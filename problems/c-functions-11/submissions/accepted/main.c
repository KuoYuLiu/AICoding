#include <stdio.h>

int isLeap(int y) {
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

int dayOfYear(int y, int m, int d) {
    int days[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    int total = d;
    for (int i = 0; i < m - 1; i++) total += days[i];
    if (m > 2 && isLeap(y)) total++;
    return total;
}

int weekday(int y, int m, int d) {
    long long total = 0;
    for (int yy = 2000; yy < y; yy++) total += isLeap(yy) ? 366 : 365;
    total += dayOfYear(y, m, d) - 1;
    return (int)((6 + total) % 7);
}

int main(void) {
    int y, m, d;
    scanf("%d %d %d", &y, &m, &d);
    printf("%d %d\n", dayOfYear(y, m, d), weekday(y, m, d));
    return 0;
}
