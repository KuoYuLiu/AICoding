#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        int y, mo, d;
        scanf("%d %d %d", &y, &mo, &d);
        int leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
        int days = 31;
        if (mo == 2) days = leap ? 29 : 28;
        else if (mo == 4 || mo == 6 || mo == 9 || mo == 11) days = 30;
        int ok = y >= 1 && mo >= 1 && mo <= 12 && d >= 1 && d <= days;
        printf(ok ? "valid\n" : "invalid\n");
    }
    return 0;
}
