#include <stdio.h>

int main(void) {
    int n, x;
    scanf("%d", &n);
    FILE *fp = fopen("nums.txt", "w");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        fprintf(fp, "%d\n", x);
    }
    fclose(fp);
    fp = fopen("nums.txt", "r");
    if (fp == NULL) return 1;
    long long sum = 0;
    while (fscanf(fp, "%d", &x) == 1) sum += x;
    fclose(fp);
    printf("%lld\n", sum);
    return 0;
}
