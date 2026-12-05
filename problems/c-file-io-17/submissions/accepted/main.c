#include <stdio.h>
#include <string.h>

int main(void) {
    int n;
    char line[128], level[16];
    scanf("%d ", &n);
    FILE *fp = fopen("server.log", "w");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        fgets(line, sizeof line, stdin);
        fputs(line, fp);
    }
    fclose(fp);
    FILE *in = fopen("server.log", "r"), *err = fopen("errors.log", "w");
    if (in == NULL || err == NULL) return 1;
    int info = 0, warn = 0, error = 0;
    while (fgets(line, sizeof line, in) != NULL) {
        if (sscanf(line, "%*s %15s", level) != 1) continue;
        if (strcmp(level, "INFO") == 0) info++;
        else if (strcmp(level, "WARN") == 0) warn++;
        else if (strcmp(level, "ERROR") == 0) {
            error++;
            fputs(line, err);
        }
    }
    fclose(in);
    fclose(err);
    printf("INFO %d\nWARN %d\nERROR %d\n", info, warn, error);
    if (error == 0) {
        printf("no errors\n");
        return 0;
    }
    err = fopen("errors.log", "r");
    if (err == NULL) return 1;
    while (fgets(line, sizeof line, err) != NULL) printf("%s", line);
    fclose(err);
    return 0;
}
