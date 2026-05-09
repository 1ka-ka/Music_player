from typing import Any
from fastapi.responses import JSONResponse


def success(data: Any = None, message: str = "success") -> dict:
    return {
        "code": 200,
        "message": message,
        "data": data,
    }


def error(code: int = 40001, message: str = "请求失败", data: Any = None, status_code: int = 200) -> JSONResponse:
    http_status = status_code if status_code != 200 else _code_to_http(code)
    return JSONResponse(
        status_code=http_status,
        content={
            "code": code,
            "message": message,
            "data": data,
        },
    )


def _code_to_http(code: int) -> int:
    if 40000 <= code < 40100:
        return 404
    if 40100 <= code < 40200:
        return 400
    if 40300 <= code < 40400:
        return 403
    return 400


def paginated(
    items: list,
    total: int,
    page: int = 1,
    page_size: int = 20,
) -> dict:
    return {
        "code": 200,
        "message": "success",
        "data": {
            "list": items,
            "total": total,
            "page": page,
            "pageSize": page_size,
        },
    }
