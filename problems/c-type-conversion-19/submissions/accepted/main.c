#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    const char *digits[10] = {"零", "壹", "貳", "參", "肆", "伍", "陸", "柒", "捌", "玖"};
    const char *units[4] = {"仟", "佰", "拾", ""};
    if (n == 0) {
        printf("零元整\n");
        return 0;
    }
    int d[4] = {n / 1000, n / 100 % 10, n / 10 % 10, n % 10};
    int started = 0, pendingZero = 0;
    for (int i = 0; i < 4; i++) {
        if (d[i] == 0) {
            if (started) pendingZero = 1;
            continue;
        }
        if (pendingZero) printf("零");
        pendingZero = 0;
        started = 1;
        printf("%s%s", digits[d[i]], units[i]);
    }
    printf("元整\n");
    return 0;
}
