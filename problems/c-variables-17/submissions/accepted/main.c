#include <stdio.h>

int main(void) {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    int maxSide = a;
    if (b > maxSide) maxSide = b;
    if (c > maxSide) maxSide = c;
    int sum2 = a + b + c - maxSide;
    long long sq = (long long) a * a + (long long) b * b + (long long) c * c - (long long) maxSide * maxSide;
    long long mx = (long long) maxSide * maxSide;
    if (sum2 <= maxSide) printf("no\n");
    else if (sq == mx) printf("right\n");
    else if (sq > mx) printf("acute\n");
    else printf("obtuse\n");
    return 0;
}
