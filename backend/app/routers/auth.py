from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AdminUser
from ..schemas import ChangePasswordIn, CredentialsOut, LoginOut, MessageOut
from ..security import create_access_token, get_current_admin, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=LoginOut)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)) -> LoginOut:
    username = form.username.strip()
    user = db.scalar(select(AdminUser).where(func.lower(AdminUser.username) == username.lower()))

    if user is None or not verify_password(form.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token, expires_in = create_access_token(user.username)
    return LoginOut(access_token=token, username=user.username, expires_in=expires_in)


@router.get("/me", response_model=CredentialsOut)
def me(admin: AdminUser = Depends(get_current_admin)) -> CredentialsOut:
    return CredentialsOut(username=admin.username)


@router.post("/change-password", response_model=MessageOut)
def change_password(
    payload: ChangePasswordIn,
    admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> MessageOut:
    if not verify_password(payload.current_password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect"
        )
    if payload.new_password == payload.current_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Choose a password different from the current one",
        )

    admin.password_hash = hash_password(payload.new_password)
    db.add(admin)
    db.commit()
    return MessageOut(detail="Password updated")
