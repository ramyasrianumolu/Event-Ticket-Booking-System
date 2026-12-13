
from fastapi import FastAPI, Depends, HTTPException ,Query
from sqlalchemy.orm import Session
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt.exceptions import InvalidTokenError
from backend.database import Base, engine, SessionLocal
from backend import models, schemas
from backend.auth import hash_password, verify_password, create_access_token, SECRET_KEY, ALGORITHM
import jwt
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime ,  timezone
Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
security = HTTPBearer()

# Database connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
        # Get currently logged-in user
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        payload = jwt.decode(
           credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = int(payload.get("sub"))

        if user_id is None:
            raise credentials_exception

    except (InvalidTokenError, TypeError, ValueError):
        raise credentials_exception

    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if user is None:
        raise credentials_exception

    return user
# Check whether logged-in user is admin
def get_current_admin(
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return current_user

# Home API
@app.get("/")
def home():
    return {"message": "Welcome to Event Ticket Booking System"}


# User Registration API
@app.post("/register", response_model=schemas.UserResponse, status_code=201)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):

    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = models.User(
        name=user.name,
        email=user.email,
        password=hash_password(user.password),
        role = "user"
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user
# User Login API
@app.post("/login", response_model=schemas.Token)
def login_user(user: schemas.UserLogin, db: Session = Depends(get_db)):

    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(user.password, existing_user.password):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
    existing_user.id,
    existing_user.role
)

    return {
    "access_token": access_token,
    "token_type": "bearer",
    "role": existing_user.role
}
# Admin Create Event API
@app.post("/events", response_model=schemas.EventResponse, status_code=201)
def create_event(
    event: schemas.EventCreate,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_admin)
):
    if event.event_date <= datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Event date must be in the future"
        )

    existing_event = db.query(models.Event).filter(
        models.Event.event_code == event.event_code
    ).first()

    if existing_event:
        raise HTTPException(
            status_code=400,
            detail="Event code already exists"
        )

    new_event = models.Event(
    title=event.title,
    venue=event.venue,
        description=event.description,
        event_date=event.event_date,
        total_seats=event.total_seats,
        available_seats=event.total_seats,
        ticket_price=event.ticket_price,
        event_code=event.event_code,
        category=event.category
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event
# Get All Events API
@app.get("/events", response_model=list[schemas.EventResponse])
def get_events(
    title: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Event).filter(
        models.Event.event_date > datetime.now()
    )

    if title:
        query = query.filter(
            models.Event.title.ilike(f"%{title}%")
        )
        if venue:
          query = query.filter(
        models.Event.venue.ilike(f"%{venue}%")
    )

    if category:
          query = query.filter(
        models.Event.category.ilike(f"%{category}%")
    )
    if start_date:
      query = query.filter(
        models.Event.event_date >= start_date
    )

    if end_date:
      query = query.filter(
        models.Event.event_date <= end_date
    )

    if min_price is not None:
     query = query.filter(
        models.Event.ticket_price >= min_price
    )

    if max_price is not None:
      query = query.filter(
        models.Event.ticket_price <= max_price
    )  

    return query.all()
    @app.put("/events/{event_id}", response_model=schemas.EventResponse)
    def update_event(
    event_id: int,
    event: schemas.EventCreate,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_admin)
):
      existing_event = db.query(models.Event).filter(
        models.Event.id == event_id
    ).first()

    if not existing_event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    duplicate_code = db.query(models.Event).filter(
        models.Event.event_code == event.event_code,
        models.Event.id != event_id
    ).first()

    if duplicate_code:
        raise HTTPException(
            status_code=400,
            detail="Event code already exists"
        )

    if event.event_date <= datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Event date must be in the future"
        )

    existing_event.title = event.title
    existing_event.venue = event.venue
    existing_event.description = event.description
    existing_event.event_date = event.event_date
    existing_event.total_seats = event.total_seats
    existing_event.ticket_price = event.ticket_price
    existing_event.event_code = event.event_code
    existing_event.category = event.category

    db.commit()
    db.refresh(existing_event)

    return existing_event
    @app.delete("/events/{event_id}")
    def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_admin)
):
       existing_event = db.query(models.Event).filter(
        models.Event.id == event_id
    ).first()

    if not existing_event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    db.delete(existing_event)
    db.commit()

    return {"message": "Event deleted successfully"}
    @app.post("/events/{event_id}/add-seats")
    def add_seats(
    event_id: int,
    seats: int = Query(..., gt=0),
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_admin)
):
     event = db.query(models.Event).filter(
        models.Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    event.total_seats += seats
    event.available_seats += seats

    db.commit()
    db.refresh(event)

    return {
        "message": "Seats added successfully",
        "total_seats": event.total_seats,
        "available_seats": event.available_seats
    }
# Book Tickets API
@app.post("/bookings", response_model=schemas.BookingResponse)
def book_tickets(
    booking: schemas.BookingCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    event = db.query(models.Event).filter(
        models.Event.id == booking.event_id
    ).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    if event.event_date <= datetime.now():
        raise HTTPException(status_code=400, detail="Event has already passed")

    if booking.ticket_count > event.available_seats:
        raise HTTPException(status_code=400, detail="Not enough seats available")

    total_price = booking.ticket_count * event.ticket_price

    new_booking = models.Booking(
        user_id=current_user.id,
        event_id=event.id,
        ticket_count=booking.ticket_count,
        total_price=total_price,
        booked_at=datetime.now(),
        status="confirmed"
    )

    event.available_seats -= booking.ticket_count

    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return new_booking
# View My Bookings API
@app.get("/my-bookings", response_model=list[schemas.BookingResponse])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    bookings = db.query(models.Booking).filter(
        models.Booking.user_id == current_user.id
    ).all()

    return bookings
# Cancel Booking API
@app.delete("/bookings/{booking_id}")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    booking = db.query(models.Booking).filter(
        models.Booking.id == booking_id,
        models.Booking.user_id == current_user.id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    event = db.query(models.Event).filter(
        models.Event.id == booking.event_id
    ).first()

    if event.event_date <= datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Cannot cancel booking after event has started"
        )

    if booking.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Booking already cancelled"
        )

    booking.status = "cancelled"
    event.available_seats += booking.ticket_count

    db.commit()

    return {"message": "Booking cancelled successfully"}

@app.get("/bookings", response_model=list[schemas.BookingResponse])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    bookings = db.query(models.Booking).filter(
        models.Booking.user_id == current_user.id
    ).all()

    return bookings
