#include <stdio.h>

struct Rect {
    int x1, y1, x2, y2;
};

long long area(struct Rect r) {
    return (long long)(r.x2 - r.x1) * (r.y2 - r.y1);
}

long long overlap(struct Rect a, struct Rect b) {
    int w = (a.x2 < b.x2 ? a.x2 : b.x2) - (a.x1 > b.x1 ? a.x1 : b.x1);
    int h = (a.y2 < b.y2 ? a.y2 : b.y2) - (a.y1 > b.y1 ? a.y1 : b.y1);
    return w > 0 && h > 0 ? (long long)w * h : 0;
}

int main(void) {
    struct Rect a, b;
    scanf("%d %d %d %d", &a.x1, &a.y1, &a.x2, &a.y2);
    scanf("%d %d %d %d", &b.x1, &b.y1, &b.x2, &b.y2);
    long long o = overlap(a, b);
    printf("%lld\n%lld\n", o, area(a) + area(b) - o);
    return 0;
}
