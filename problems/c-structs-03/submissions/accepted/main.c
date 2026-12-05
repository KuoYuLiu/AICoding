#include <stdio.h>
#include <string.h>

struct Rect {
    int w, h;
};

int main(void) {
    struct Rect r;
    scanf("%d %d", &r.w, &r.h);
    printf("%d %d\n", r.w * r.h, 2 * (r.w + r.h));
    if (r.w == r.h) printf("square\n");
    return 0;
}
