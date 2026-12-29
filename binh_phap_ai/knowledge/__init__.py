"""Kho tri thức binh pháp: nguyên tắc, trận đồ, mưu kế.

Tất cả nội dung là lời diễn giải ngắn của dự án, không chép nguyên văn sách.
Mỗi mục ghi rõ nguồn (khóa trong `SOURCES`).
"""
from .sources import SOURCES
from .principles import NGU_SU, THAT_KE, DIA_HINH, CUU_DIA, MUU_CONG_RULES, DOCTRINES
from .formations import FORMATIONS, Formation, ELEMENT_COUNTERS
from .stratagems import STRATAGEMS, Stratagem
from .guide import GUIDE

__all__ = [
    "SOURCES", "NGU_SU", "THAT_KE", "DIA_HINH", "CUU_DIA", "MUU_CONG_RULES",
    "DOCTRINES", "FORMATIONS", "Formation", "ELEMENT_COUNTERS", "STRATAGEMS",
    "Stratagem", "GUIDE",
]
