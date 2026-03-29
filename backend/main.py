import os
import uuid
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import uuid
from datetime import datetime, timezone
import logging
import requests
from datetime import datetime, timezone
from dotenv import load_dotenv
import google.generativeai as genai
from requests_oauthlib import OAuth1
from pymongo import MongoClient


load_dotenv()

logger = logging.getLogger(__name__)
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

API_KEY = os.getenv("TWITTER_API_KEY")
API_SECRET = os.getenv("TWITTER_API_SECRET")
ACCESS_TOKEN = os.getenv("TWITTER_ACCESS_TOKEN")
ACCESS_TOKEN_SECRET = os.getenv("TWITTER_ACCESS_TOKEN_SECRET")
NEWS_API_KEY=os.getenv("NEWS_API_KEY")
NEWS_API_BASE_URL = "https://newsapi.org/v2"

MONGO_URL = os.environ.get('MONGO_URL')
DB_NAME = os.environ.get('DB_NAME')

genai.configure(api_key=GEMINI_API_KEY)


def generate_ai_content_with_gemini(title: str, description: str, model_name: str = "gemini-1.5-flash") -> tuple[str, str]:
    """Generate AI summary and social media post using Gemini API directly"""
    try:
        if not GEMINI_API_KEY:
            logger.warning("Gemini API key not configured, using fallback content")
            return f"Summary: {title}", f"Check out: {title[:100]} #News"
        
        model = genai.GenerativeModel(model_name)
        
        summary_prompt = f"""
        Create a concise, engaging summary of this news article in 2-3 sentences. 
        Make it informative and easy to understand.
        
        Title: {title}
        Description: {description}
        
        Provide only the summary text, no additional formatting or labels.
        """
        
        summary_response = model.generate_content(
            summary_prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.7,
                max_output_tokens=150,
            )
        )
        
        ai_summary = summary_response.text.strip()
        
        social_prompt = f"""
        Create an engaging social media post for this news article. Follow these rules:
        1. Must be under 200 characters (leaving room for URL)
        2. Include 2-3 relevant hashtags
        3. Be engaging and informative
        4. Use a professional but accessible tone
        5. Provide ONLY the post text, no extra formatting or labels
        
        Title: {title}
        Description: {description}
        """
        
        social_response = model.generate_content(
            social_prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.8,
                max_output_tokens=100,
            )
        )
        
        ai_social_post = social_response.text.strip()
        
        if len(ai_social_post) > 200:
            ai_social_post = ai_social_post[:197] + "..."
        
        logger.info(f"Generated AI content for: {title[:50]}...")
        
        return ai_summary, ai_social_post
        
    except Exception as e:
        logger.error(f"Error generating AI content with Gemini: {e}")
        return (
            f"AI-generated summary for: {title}",
            f"Check out this news: {title[:100]} #News #Breaking"
        )


# result = generate_ai_content_with_gemini('iPhone 17', 'This is the new iPhone.')
# print(result)

def post_tweet():
    auth = OAuth1(API_KEY, API_SECRET, ACCESS_TOKEN, ACCESS_TOKEN_SECRET)

    url = "https://api.twitter.com/2/tweets"

    payload = {
        "text": "Sharing my career goals and latest industry trends with my network! #CareerDevelopment #TechTrends"
    }

    response = requests.post(url, json=payload, auth=auth)

    # Check the response
    if response.status_code == 201 or response.status_code == 200:
        print("Tweet posted successfully!")
        print(response.json())
    else:
        print("Failed to post tweet.")
        print(response.status_code, response.text)

# post_tweet()

def fetch_news(category="general", country="us", page_size=10):
    """Fetch news from News API"""
    if not NEWS_API_KEY or NEWS_API_KEY == "demo_key":
        return None, "News API key not configured"
    
    try:
        url = f"{NEWS_API_BASE_URL}/top-headlines"
        params = {
            "apiKey": NEWS_API_KEY,
            "category": category,
            "country": country,
            "language": "en",
            "pageSize": page_size
        }
        
        response = requests.get(url, params=params)
        
        if response.status_code == 200:
            data = response.json()
            if data.get("status") == "ok":
                return data.get("articles", []), None
            else:
                return None, f"API Error: {data.get('message', 'Unknown error')}"
        else:
            return None, f"HTTP Error: {response.status_code}"
            
    except Exception as e:
        return None, f"Error: {str(e)}"

# print(fetch_news())

def test_db_connection():
    """Test MongoDB connection and operations (synchronous version)"""
    print("🔍 Testing MongoDB Connection...")
    print("=" * 50)
    
    try:
        # Connect to MongoDB
        client = MongoClient(MONGO_URL)
        db = client[DB_NAME]
        
        # Test connection by pinging
        client.admin.command('ping')
        print("✅ Successfully connected to MongoDB!")
        
        # List all collections
        collections = db.list_collection_names()
        print(f"📁 Available Collections: {collections}")
        
        # Check articles collection specifically
        if 'articles' in collections:
            article_count = db.articles.count_documents({})
            print(f"📰 Articles in database: {article_count}")
            
            if article_count > 0:
                # Show sample articles
                print("\n📋 Sample Articles:")
                for article in db.articles.find().limit(3):
                    print(f"   • {article.get('title', 'No title')[:60]}...")
                    print(f"     Source: {article.get('source', 'Unknown')}")
                    print(f"     Category: {article.get('category', 'Unknown')}")
                    print(f"     Posted: {article.get('processed_at', 'Unknown')}")
                    print()
            else:
                print("⚠️  Articles collection is empty")
        else:
            print("⚠️  Articles collection doesn't exist yet")
        
        # Test write operation
        print("\n🔄 Testing write operation...")
        test_doc = {
            "test_id": str(uuid.uuid4()),
            "message": "Database connection test",
            "timestamp": datetime.now(timezone.utc)
        }
        
        result = db.test_collection.insert_one(test_doc)
        print(f"✅ Test document inserted with ID: {result.inserted_id}")
        
        # Clean up test document
        db.test_collection.delete_one({"_id": result.inserted_id})
        print("✅ Test document cleaned up")
        
        # Close connection
        client.close()
        print("\n✅ Database connection test completed successfully!")
        return True
        
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        return False

# test_db_connection()

def check_indexes():
    """Check if proper indexes exist (synchronous version)"""
    print("\n🔍 Checking Database Indexes...")
    
    try:
        client = MongoClient(MONGO_URL)
        db = client[DB_NAME]
        
        if 'articles' in db.list_collection_names():
            indexes = list(db.articles.list_indexes())
            print("📊 Current Indexes:")
            for idx in indexes:
                print(f"   • {idx['name']}: {idx.get('key', {})}")
            
            # Suggest useful indexes
            print("\n💡 Suggested Indexes for Performance:")
            print("   • URL index (for duplicate detection)")
            print("   • Category index (for filtering)")
            print("   • Processed_at index (for sorting)")
            print("   • Twitter_posted index (for filtering)")
        
        client.close()
        
    except Exception as e:
        print(f"❌ Error checking indexes: {e}")

# check_indexes()

def add_sample_data():
    """Add sample data if no real news available"""
    print("\n📝 Adding sample data...")

    try:
        client = MongoClient(MONGO_URL)
        db = client[DB_NAME]

        sample_articles = [
            {
                "id": str(uuid.uuid4()),
                "title": "AI Revolution: New Language Model Breaks Performance Records",
                "description": "Scientists have developed a groundbreaking AI system that demonstrates unprecedented capabilities in natural language understanding and generation.",
                "content": "In a major breakthrough for artificial intelligence...",
                "url": "https://example.com/ai-breakthrough",
                "published_at": datetime.now(timezone.utc),
                "source": "Tech News Daily",
                "category": "technology",
                "ai_summary": "Scientists unveil a revolutionary AI language model that sets new performance benchmarks. The system shows remarkable improvements in understanding context and generating human-like responses. This advancement could transform how we interact with AI systems.",
                "ai_social_post": "🚀 Revolutionary AI breakthrough! New language model sets unprecedented performance records. The future of AI is here! #AI #Technology #Innovation",
                "image_url": "https://example.com/ai-image.jpg",
                "processed_at": datetime.now(timezone.utc),
                "twitter_posted": False,
                "twitter_post_id": None,
                "twitter_posted_at": None
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Quantum Computing Milestone: 1000-Qubit Processor Achieved",
                "description": "Researchers successfully demonstrate a 1000-qubit quantum processor, marking a significant step toward practical quantum computing applications.",
                "content": "The quantum computing field has reached another milestone...",
                "url": "https://example.com/quantum-computing",
                "published_at": datetime.now(timezone.utc),
                "source": "Science Journal",
                "category": "science",
                "ai_summary": "Researchers achieve a major quantum computing breakthrough with a 1000-qubit processor. This milestone brings practical quantum computing applications significantly closer to reality. The achievement represents years of technological advancement.",
                "ai_social_post": "⚡ Quantum leap! Scientists achieve 1000-qubit processor milestone. Practical quantum computing is getting closer! #QuantumComputing #Science #Technology",
                "image_url": "https://example.com/quantum-image.jpg",
                "processed_at": datetime.now(timezone.utc),
                "twitter_posted": False,
                "twitter_post_id": None,
                "twitter_posted_at": None
            }
        ]

        for article in sample_articles:
            try:
                db.articles.insert_one(article)
                print(f"✅ Added: {article['title'][:50]}...")
            except Exception as e:
                print(f"⚠️  Could not add sample article: {e}")

        client.close()
        print("✅ Sample data added successfully!")
        return True

    except Exception as e:
        print(f"❌ Error adding sample data: {e}")
        return False

def view_database_contents():
    """View current database contents"""
    print("\n👀 Current Database Contents:")
    print("=" * 50)

    try:
        client = MongoClient(MONGO_URL)
        db = client[DB_NAME]

        total_articles = db.articles.count_documents({})
        print(f"📊 Total Articles: {total_articles}")

        if total_articles > 0:
            pipeline = [
                {"$group": {"_id": "$category", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}}
            ]

            print("\n📂 Articles by Category:")
            results = db.articles.aggregate(pipeline)
            for result in results:
                print(f"   • {result['_id']}: {result['count']} articles")

            print("\n📰 Recent Articles:")
            articles = db.articles.find().sort("processed_at", -1).limit(5)
            for article in articles:
                print(f"   • {article['title'][:60]}...")
                print(f"     Source: {article.get('source', 'Unknown')}")
                print(f"     Category: {article.get('category', 'Unknown')}")
                print(f"     AI Summary: {article.get('ai_summary', 'None')[:100]}...")
                print()

        client.close()

    except Exception as e:
        print(f"❌ Error viewing database: {e}")

# add_sample_data()
# view_database_contents()

async def test_mongo_async():
    """Test MongoDB with async operations"""

    print("🔍 Connecting to MongoDB...")
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]

    try:
        # Ping the server
        await client.admin.command('ping')
        print("✅ MongoDB is reachable!")

        # Insert a test document
        test_doc = {
            "id": str(uuid.uuid4()),
            "message": "Async test document",
            "timestamp": datetime.now(timezone.utc)
        }
        print("📝 Inserting test document...")
        result = await db.test_collection.insert_one(test_doc)
        print(f"✅ Document inserted with ID: {result.inserted_id}")

        # Retrieve the document
        print("🔍 Retrieving test document...")
        found = await db.test_collection.find_one({"id": test_doc["id"]})
        if found:
            print(f"✅ Found document: {found}")
        else:
            print("❌ Document not found")

        # Wait to simulate delay
        print("⏳ Waiting for 2 seconds...")
        await asyncio.sleep(2)

        # Delete the document
        print("🗑️ Deleting test document...")
        delete_result = await db.test_collection.delete_one({"id": test_doc["id"]})
        print(f"✅ Deleted {delete_result.deleted_count} document(s)")

    except Exception as e:
        print(f"❌ MongoDB error: {e}")

    finally:
        client.close()
        print("✅ MongoDB connection closed.")

asyncio.run(test_mongo_async())
