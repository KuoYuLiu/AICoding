#include <stdio.h>

int main(void) {
    int n;
    char line[128];
    scanf("%d ", &n);
    remove("log.txt");
    for (int i = 0; i < n; i++) {
        fgets(line, sizeof line, stdin);
        FILE *fp = fopen("log.txt", "a");
        if (fp == NULL) return 1;
        fputs(line, fp);
        fclose(fp);
    }
    FILE *fp = fopen("log.txt", "r");
    if (fp == NULL) return 1;
    int count = 0;
    while (fgets(line, sizeof line, fp) != NULL) {
        printf("%s", line);
        count++;
    }
    fclose(fp);
    printf("%d\n", count);
    return 0;
}
