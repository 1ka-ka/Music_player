"""
统一 API 响应封装
所有接口返回统一的 JSON 格式，便于前端统一处理
"""
from typing import Any, Optional


def success(data: Any = None, message: str = "success") -> dict:
    """
    成功响应封装
    :param data: 响应数据
    :param message: 提示消息
    :return: 统一格式字典
    """
    return {
        "code": 200,
        "message": message,
        "data": data,
    }


def error(code: int = 40001, message: str = "请求失败", data: Any = None) -> dict:
    """
    错误响应封装
    :param code: 错误码
    :param message: 错误消息
    :param data: 附加数据
    :return: 统一格式字典
    """
    return {
        "code": code,
        "message": message,
        "data": data,
    }


def paginated(
    items: list,
    total: int,
    page: int = 1,
    page_size: int = 20,
) -> dict:
    """
    分页响应封装
    :param items: 当前页数据列表
    :param total: 总记录数
    :param page: 当前页码
    :param page_size: 每页条数
    :return: 统一格式字典，data 中包含分页信息
    """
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
