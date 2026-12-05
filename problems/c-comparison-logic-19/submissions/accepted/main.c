#include <stdio.h>

int main(void) {
    int kwh;
    scanf("%d", &kwh);
    int limits[3] = {120, 330, 500};
    double rates[4] = {1.68, 2.45, 3.70, 5.04};
    double fee = 0;
    int prev = 0;
    for (int i = 0; i < 4; i++) {
        int top = i < 3 ? limits[i] : kwh;
        if (kwh <= prev) break;
        int used = (kwh < top ? kwh : top) - prev;
        if (used > 0) fee += used * rates[i];
        prev = top;
    }
    printf("%.2f\n", fee);
    return 0;
}
