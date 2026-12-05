#include <stdio.h>

int main(void) {
    int w, reg, express;
    scanf("%d %d %d", &w, &reg, &express);
    int fee;
    if (w <= 20) fee = 8;
    else if (w <= 50) fee = 16;
    else if (w <= 100) fee = 24;
    else if (w <= 250) fee = 40;
    else if (w <= 500) fee = 72;
    else {
        printf("too heavy\n");
        return 0;
    }
    if (reg) fee += 28;
    if (express) fee += 7;
    printf("%d\n", fee);
    return 0;
}
