#include <stdio.h>

int main(void) {
    int t;
    scanf("%d", &t);
    printf("%d 小時 %d 分鐘\n", t / 60, t % 60);
    return 0;
}
