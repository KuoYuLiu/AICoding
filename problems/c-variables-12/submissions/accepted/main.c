#include <stdio.h>

int main(void) {
    int s1, c1, s2, c2, s3, c3;
    scanf("%d %d %d %d %d %d", &s1, &c1, &s2, &c2, &s3, &c3);
    double avg = (double) (s1 * c1 + s2 * c2 + s3 * c3) / (c1 + c2 + c3);
    printf("%.2f\n", avg);
    return 0;
}
