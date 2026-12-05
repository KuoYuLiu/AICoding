#include <stdio.h>
#include <string.h>

struct Point {
    int x, y;
};

int main(void) {
    struct Point p, q;
    int dx, dy;
    scanf("%d %d %d %d", &p.x, &p.y, &dx, &dy);
    q = p;
    q.x += dx;
    q.y += dy;
    printf("p = (%d, %d)\nq = (%d, %d)\n", p.x, p.y, q.x, q.y);
    return 0;
}
