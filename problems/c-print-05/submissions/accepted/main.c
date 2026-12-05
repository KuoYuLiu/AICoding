#include <stdio.h>

int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("答對 %d/%d，正確率 %d%%\n", a, b, a * 100 / b);
    return 0;
}
