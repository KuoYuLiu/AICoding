#include <stdio.h>

int main(void) {
    int n, q, p, s;
    scanf("%d %d", &n, &q);
    FILE *fp = fopen("squares.txt", "w");
    if (fp == NULL) return 1;
    for (long long i = 1; i <= n; i++) fprintf(fp, "%lld\n", i * i);
    fclose(fp);
    fp = fopen("squares.txt", "r");
    if (fp == NULL) return 1;
    while (q-- > 0) {
        scanf("%d %d", &p, &s);
        rewind(fp);
        long long v;
        long long from = (long long)(p - 1) * s, to = (long long)p * s;
        int line = 0, printed = 0;
        while (line < to && fscanf(fp, "%lld", &v) == 1) {
            if (line >= from) {
                printf(printed ? " %lld" : "%lld", v);
                printed = 1;
            }
            line++;
        }
        printf(printed ? "\n" : "empty\n");
    }
    fclose(fp);
    return 0;
}
