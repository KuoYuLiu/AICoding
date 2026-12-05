#include <stdio.h>

int main(void) {
    int n, s;
    char name[31];
    scanf("%d", &n);
    FILE *fp = fopen("scores.txt", "w");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        scanf("%30s %d", name, &s);
        fprintf(fp, "%s %d\n", name, s);
    }
    fclose(fp);
    fp = fopen("scores.txt", "r");
    if (fp == NULL) return 1;
    int total = 0, count = 0;
    while (fscanf(fp, "%30s %d", name, &s) == 2) {
        if (s >= 60) printf("%s\n", name);
        total += s;
        count++;
    }
    fclose(fp);
    printf("%.1f\n", (double)total / count);
    return 0;
}
