#include <stdio.h>
#include <string.h>

int main(void) {
    int q;
    char cmd[8], id[21], name[21], fid[21], fname[21];
    scanf("%d", &q);
    remove("students.txt");
    while (q-- > 0) {
        scanf("%7s", cmd);
        if (strcmp(cmd, "add") == 0) {
            scanf("%20s %20s", id, name);
            FILE *fp = fopen("students.txt", "a");
            if (fp == NULL) return 1;
            fprintf(fp, "%s %s\n", id, name);
            fclose(fp);
            continue;
        }
        if (strcmp(cmd, "find") == 0) scanf("%20s", id);
        FILE *fp = fopen("students.txt", "r");
        int count = 0, found = 0;
        if (fp != NULL) {
            while (fscanf(fp, "%20s %20s", fid, fname) == 2) {
                count++;
                if (!found && strcmp(cmd, "find") == 0 && strcmp(fid, id) == 0) {
                    printf("%s\n", fname);
                    found = 1;
                }
            }
            fclose(fp);
        }
        if (strcmp(cmd, "count") == 0) printf("%d\n", count);
        else if (!found) printf("not found\n");
    }
    return 0;
}
