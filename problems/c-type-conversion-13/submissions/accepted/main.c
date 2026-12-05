#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    double total = 0;
    for (int i = 0; i < n; i++) {
        int s;
        scanf("%d", &s);
        double g = (s - 50) / 10.0;
        if (g < 0) g = 0;
        if (g > 4) g = 4;
        total += g;
        printf("%.1f\n", g);
    }
    printf("%.2f\n", total / n);
    return 0;
}
