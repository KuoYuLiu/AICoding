#include <stdio.h>
#include <string.h>

int main(void) {
    int n;
    char line[64], key[32];
    scanf("%d", &n);
    FILE *fp = fopen("config.txt", "w");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        scanf("%63s", line);
        fprintf(fp, "%s\n", line);
    }
    fclose(fp);
    scanf("%31s", key);
    fp = fopen("config.txt", "r");
    if (fp == NULL) return 1;
    int found = 0;
    size_t k = strlen(key);
    while (!found && fscanf(fp, "%63s", line) == 1)
        if (strncmp(line, key, k) == 0 && line[k] == '=') {
            printf("%s\n", line + k + 1);
            found = 1;
        }
    fclose(fp);
    if (!found) printf("missing\n");
    return 0;
}
