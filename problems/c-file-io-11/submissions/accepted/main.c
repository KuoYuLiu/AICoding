#include <stdio.h>
#include <string.h>

int main(void) {
    int n;
    char line[128], name[31], best[31] = "";
    scanf("%d", &n);
    FILE *fp = fopen("grades.csv", "w");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        scanf("%127s", line);
        fprintf(fp, "%s\n", line);
    }
    fclose(fp);
    FILE *in = fopen("grades.csv", "r"), *out = fopen("report.txt", "w");
    if (in == NULL || out == NULL) return 1;
    int bestTotal = -1, a, b, c;
    while (fgets(line, sizeof line, in) != NULL) {
        if (sscanf(line, "%30[^,],%d,%d,%d", name, &a, &b, &c) != 4) continue;
        fprintf(out, "%s %d\n", name, a + b + c);
        if (a + b + c > bestTotal) {
            bestTotal = a + b + c;
            strcpy(best, name);
        }
    }
    fclose(in);
    fclose(out);
    out = fopen("report.txt", "r");
    if (out == NULL) return 1;
    while (fgets(line, sizeof line, out) != NULL) printf("%s", line);
    fclose(out);
    printf("%s\n", best);
    return 0;
}
