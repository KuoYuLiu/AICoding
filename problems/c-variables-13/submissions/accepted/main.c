#include <stdio.h>

int main(void) {
    int x, big, small;
    scanf("%d", &x);
    big = small = x;
    for (int i = 0; i < 3; i++) {
        scanf("%d", &x);
        big = x > big ? x : big;
        small = x < small ? x : small;
    }
    printf("%d %d\n", big, small);
    return 0;
}
