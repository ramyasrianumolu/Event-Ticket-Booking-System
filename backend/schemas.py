
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime

# User Registration
class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str
    password: str = Field(min_length=8)
    role: str = "user"

# User Login
class UserLogin(BaseModel):
    email: str
    password: str


# User Response
class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    model_config = ConfigDict(from_attributes=True)


# JWT Token Response
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
# Event Creation
class EventCreate(BaseModel):
    title: str
    venue: str
    description: str
    event_date: datetime
    total_seats: int = Field(gt=0)
    ticket_price: float = Field(gt=0)
    event_code: str
    category: str
    # Event Response
class EventResponse(BaseModel):
    id: int
    title: str
    venue: str
    description: str
    event_date: datetime
    total_seats: int
    available_seats: int
    ticket_price: float
    event_code: str
    category: str
    model_config = ConfigDict(from_attributes=True)
class BookingCreate(BaseModel):
      event_id: int
      ticket_count: int = Field(gt=0)


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    ticket_count: int
    total_price: float
    booked_at: datetime
    status: str

    model_config = ConfigDict(from_attributes=True)