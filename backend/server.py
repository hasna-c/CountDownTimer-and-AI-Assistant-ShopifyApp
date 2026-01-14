from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone
from groq import Groq
import json

# Load environment
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize services
try:
    api_key = os.environ.get('GROQ_API_KEY', '')
    if not api_key or api_key.strip() == '':
        logger.error("GROQ_API_KEY not found in environment variables!")
        groq_client = None
    else:
        groq_client = Groq(api_key=api_key)
        logger.info("Groq client initialized successfully")
except Exception as e:
    logger.error(f"Failed to initialize Groq client: {e}")
    groq_client = None

# In-memory storage with file persistence
TIMERS_FILE = ROOT_DIR / "timers_data.json"

def load_timers():
    """Load timers from JSON file"""
    if TIMERS_FILE.exists():
        try:
            with open(TIMERS_FILE, 'r') as f:
                data = json.load(f)
                # Convert ISO strings back to datetime objects and reconstruct models
                timers = {}
                for timer_id, timer_data in data.items():
                    try:
                        # Parse dates if they exist
                        if timer_data.get('start_date'):
                            timer_data['start_date'] = datetime.fromisoformat(timer_data['start_date'])
                        if timer_data.get('end_date'):
                            timer_data['end_date'] = datetime.fromisoformat(timer_data['end_date'])
                        if timer_data.get('created_at'):
                            timer_data['created_at'] = datetime.fromisoformat(timer_data['created_at'])
                        if timer_data.get('updated_at'):
                            timer_data['updated_at'] = datetime.fromisoformat(timer_data['updated_at'])
                        
                        # Reconstruct nested objects
                        if timer_data.get('targeting'):
                            timer_data['targeting'] = TimerTargeting(**timer_data['targeting'])
                        if timer_data.get('customization'):
                            timer_data['customization'] = TimerCustomization(**timer_data['customization'])
                        
                        timer = Timer(**timer_data)
                        timers[timer_id] = timer
                    except Exception as e:
                        logger.error(f"Error loading timer {timer_id}: {e}")
                        continue
                logger.info(f"Loaded {len(timers)} timers from file")
                return timers
        except Exception as e:
            logger.error(f"Error loading timers file: {e}")
    return {}

def save_timers():
    """Save timers to JSON file"""
    try:
        data = {}
        for timer_id, timer in timers_store.items():
            # Convert Timer objects to dict for JSON serialization
            timer_dict = {
                "id": timer.id,
                "shop_id": timer.shop_id,
                "name": timer.name,
                "timer_type": timer.timer_type,
                "start_date": timer.start_date.isoformat() if timer.start_date else None,
                "end_date": timer.end_date.isoformat() if timer.end_date else None,
                "duration_hours": timer.duration_hours,
                "targeting": timer.targeting.model_dump(),
                "customization": timer.customization.model_dump(),
                "is_active": timer.is_active,
                "created_at": timer.created_at.isoformat(),
                "updated_at": timer.updated_at.isoformat()
            }
            data[timer_id] = timer_dict
        with open(TIMERS_FILE, 'w') as f:
            json.dump(data, f, indent=2)
        logger.info(f"Saved {len(timers_store)} timers to file")
    except Exception as e:
        logger.error(f"Error saving timers: {e}")

# Initialize timers_store (will be populated after models are defined)
timers_store = {}

# Models
class TimerCustomization(BaseModel):
    position: Literal["top", "bottom", "above_price"] = "top"
    background_color: str = "#FF0000"
    text_color: str = "#FFFFFF"
    font_size: str = "16px"
    headline_text: str = "Limited Time Offer!"
    urgency_text: Optional[str] = None

class TimerTargeting(BaseModel):
    type: Literal["all", "products", "collections"] = "all"
    product_ids: List[str] = Field(default_factory=list)
    collection_ids: List[str] = Field(default_factory=list)

class Timer(BaseModel):
    model_config = {"json_encoders": {datetime: lambda v: v.isoformat() if v else None}}
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    shop_id: str
    name: str
    timer_type: Literal["fixed", "evergreen"]
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    duration_hours: Optional[int] = None
    targeting: TimerTargeting
    customization: TimerCustomization
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TimerResponse(BaseModel):
    """Response model with frontend-friendly field names"""
    id: str
    shopId: str
    name: str
    type: str
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    duration: Optional[int] = None
    headline: Optional[str] = None
    subtext: Optional[str] = None
    isActive: bool
    createdAt: Optional[str] = None
    
    @classmethod
    def from_timer(cls, timer: Timer):
        """Convert internal Timer to frontend-friendly TimerResponse"""
        return cls(
            id=timer.id,
            shopId=timer.shop_id,
            name=timer.name,
            type=timer.timer_type,
            startDate=timer.start_date.isoformat() if timer.start_date else None,
            endDate=timer.end_date.isoformat() if timer.end_date else None,
            duration=timer.duration_hours,
            headline=timer.customization.headline_text,
            subtext=timer.customization.urgency_text,
            isActive=timer.is_active,
            createdAt=timer.created_at.isoformat()
        )

class TimerCreate(BaseModel):
    shopId: str
    name: str
    type: Literal["fixed", "evergreen"]
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    duration: Optional[int] = None
    headline: Optional[str] = None
    subtext: Optional[str] = None
    isActive: bool = True
    targeting: Optional[TimerTargeting] = None
    style: Optional[dict] = None
    
    @field_validator('shopId')
    @classmethod
    def validate_shop_id(cls, v):
        """Validate shop ID is not empty and safe"""
        if not v or not isinstance(v, str):
            raise ValueError('shopId must be a non-empty string')
        if len(v) > 255:
            raise ValueError('shopId must be less than 255 characters')
        return v.strip()
    
    @field_validator('name')
    @classmethod
    def validate_name(cls, v):
        """Validate timer name"""
        if not v or not isinstance(v, str):
            raise ValueError('name must be a non-empty string')
        if len(v) > 255:
            raise ValueError('name must be less than 255 characters')
        if len(v) < 3:
            raise ValueError('name must be at least 3 characters')
        return v.strip()
    
    @field_validator('headline')
    @classmethod
    def validate_headline(cls, v):
        """Validate headline text"""
        if v is not None:
            if len(v) > 500:
                raise ValueError('headline must be less than 500 characters')
        return v
    
    @field_validator('duration')
    @classmethod
    def validate_duration(cls, v):
        """Validate duration is positive integer"""
        if v is not None:
            if v <= 0:
                raise ValueError('duration must be a positive integer')
            if v > 86400 * 365:  # Max 1 year
                raise ValueError('duration must not exceed 1 year')
        return v

class AIGeneratedTimer(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    duration: Optional[int] = None
    headline: Optional[str] = None
    subtext: Optional[str] = None

class AITimerRequest(BaseModel):
    shop_id: str
    product_title: Optional[str] = None
    collection_title: Optional[str] = None
    intent: str

class AITimerResponse(BaseModel):
    timer_type: str
    duration_hours: Optional[int] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    headline_text: str
    urgency_text: Optional[str] = None

# Create app (no lifespan needed)
app = FastAPI(title="Countdown Timer API")

# Load timers from persistent storage
timers_store.update(load_timers())

api_router = APIRouter(prefix="/api")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
@api_router.get("/")
async def api_root():
    return {"message": "Shopify Countdown Timer API", "version": "1.0.0"}

@api_router.post("/timers", response_model=TimerResponse)
async def create_timer(timer_data: TimerCreate):
    try:
        # Convert frontend field names to backend Timer model
        timer_dict = {
            "shop_id": timer_data.shopId,
            "name": timer_data.name,
            "timer_type": timer_data.type,
            "start_date": datetime.fromisoformat(timer_data.startDate) if timer_data.startDate else None,
            "end_date": datetime.fromisoformat(timer_data.endDate) if timer_data.endDate else None,
            "duration_hours": timer_data.duration,
            "targeting": timer_data.targeting or TimerTargeting(),
            "customization": TimerCustomization(
                headline_text=timer_data.headline or "Limited Time Offer!",
                urgency_text=timer_data.subtext
            ),
            "is_active": timer_data.isActive
        }
        timer = Timer(**timer_dict)
        # Store in memory
        timers_store[timer.id] = timer
        save_timers()  # Persist to file
        logger.info(f"Created timer: {timer.id}")
        return TimerResponse.from_timer(timer)
    except Exception as e:
        logger.error(f"Error creating timer: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@api_router.get("/timers", response_model=List[TimerResponse])
async def get_timers(shop_id: str = Query(None), shopId: str = Query(None)):
    # Accept both shop_id and shopId for flexibility
    shop = shop_id or shopId
    if not shop:
        raise HTTPException(status_code=400, detail="shop_id or shopId parameter required")
    logger.info(f"Getting timers for shop: {shop}")
    # Return timers from memory store filtered by shop
    timers = [timer for timer in timers_store.values() if timer.shop_id == shop]
    return [TimerResponse.from_timer(t) for t in timers]

@api_router.get("/timers/{timer_id}", response_model=TimerResponse)
async def get_timer(timer_id: str):
    logger.info(f"Getting timer: {timer_id}")
    if timer_id not in timers_store:
        raise HTTPException(status_code=404, detail="Timer not found")
    return TimerResponse.from_timer(timers_store[timer_id])

@api_router.put("/timers/{timer_id}", response_model=Timer)
async def update_timer(timer_id: str, timer_data: dict):
    logger.info(f"Updating timer: {timer_id}")
    if timer_id not in timers_store:
        raise HTTPException(status_code=404, detail="Timer not found")
    # TODO: Update timer in store
    raise HTTPException(status_code=501, detail="Update not implemented yet")

@api_router.delete("/timers/{timer_id}")
async def delete_timer(timer_id: str):
    logger.info(f"Deleting timer: {timer_id}")
    if timer_id not in timers_store:
        raise HTTPException(status_code=404, detail="Timer not found")
    del timers_store[timer_id]
    save_timers()  # Persist to file
    return {"status": "deleted"}

@api_router.get("/widget/timer")
async def get_widget_timer(shop: str = Query(...)):
    logger.info(f"Getting widget for shop: {shop}")
    return {"timer": None}

@api_router.post("/timers/generate-ai")
async def generate_ai_timer(request: AITimerRequest):
    try:
        logger.info(f"Generating AI timer for shop: {request.shop_id}")
        if not groq_client:
            # Return mock data if Groq not available
            return {
                "timer_data": {
                    "name": request.product_title or "AI Generated Timer",
                    "type": "evergreen",
                    "duration": 86400,  # 24 hours in seconds
                    "headline": "Limited Time Offer!",
                    "subtext": "Don't miss out"
                }
            }
        
        # Use Groq to generate timer
        prompt = f"""Generate a countdown timer configuration for:
Product: {request.product_title or 'Unknown'}
Collection: {request.collection_title or 'General'}
Intent: {request.intent}

Return ONLY a valid JSON object with these fields (no markdown, no extra text):
{{
  "name": "timer name",
  "type": "fixed|evergreen",
  "duration": number in seconds (for evergreen),
  "headline": "main headline text",
  "subtext": "subtext or urgency message"
}}"""
        
        message = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.1-8b-instant",
            temperature=0.7
        )
        
        response_text = message.choices[0].message.content.strip()
        # Remove markdown code blocks if present
        if response_text.startswith("```"):
            response_text = response_text.split("```")[1]
            if response_text.startswith("json"):
                response_text = response_text[4:]
        response_text = response_text.strip()
        
        timer_data = json.loads(response_text)
        return {"timer_data": timer_data}
    except json.JSONDecodeError as e:
        logger.error(f"Error parsing AI response: {e}")
        return {
            "timer_data": {
                "name": request.product_title or "AI Generated Timer",
                "type": "evergreen",
                "duration": 86400,
                "headline": "Limited Time Offer!",
                "subtext": "Don't miss out"
            }
        }
    except Exception as e:
        logger.error(f"Error generating AI timer: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/analytics/timer/{timer_id}")
async def get_timer_analytics(timer_id: str):
    return {
        "timer_id": timer_id,
        "total_impressions": 0,
        "daily_data": []
    }

@api_router.get("/analytics/shop/{shop_id}")
async def get_shop_analytics(shop_id: str):
    return {
        "shop_id": shop_id,
        "total_impressions": 0,
        "timer_data": []
    }

# Health check
@app.get("/health")
async def health_check():
    return {"status": "ok", "message": "Server is running"}

# Include router
app.include_router(api_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
