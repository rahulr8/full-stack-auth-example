from fastapi import HTTPException, status


class KPIError(HTTPException):
    def __init__(
        self, message: str, tag: str, status: int = status.HTTP_400_BAD_REQUEST
    ):
        self.tag = tag
        super().__init__(detail=message, status_code=status)
