#include <stdio.h>
#include <ctype.h>
#include <string.h>

int main(void) {
    int n;
    char line[128];
    scanf("%d ", &n);
    FILE *fp = fopen("article.txt", "w");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        fgets(line, sizeof line, stdin);
        fputs(line, fp);
    }
    fclose(fp);
    static char words[200][31];
    int cnt[200] = {0}, k = 0, len = 0, c;
    char cur[31];
    fp = fopen("article.txt", "r");
    if (fp == NULL) return 1;
    do {
        c = fgetc(fp);
        if (c != EOF && isalpha(c)) {
            if (len < 30) cur[len++] = (char)tolower(c);
        } else if (len > 0) {
            cur[len] = '\0';
            int f = -1;
            for (int i = 0; i < k; i++)
                if (strcmp(words[i], cur) == 0) f = i;
            if (f < 0) {
                strcpy(words[k], cur);
                f = k++;
            }
            cnt[f]++;
            len = 0;
        }
    } while (c != EOF);
    fclose(fp);
    for (int i = 0; i < k; i++)
        for (int j = i + 1; j < k; j++)
            if (strcmp(words[i], words[j]) > 0) {
                char t[31];
                strcpy(t, words[i]);
                strcpy(words[i], words[j]);
                strcpy(words[j], t);
                int tc = cnt[i];
                cnt[i] = cnt[j];
                cnt[j] = tc;
            }
    for (int i = 0; i < k; i++) printf("%s %d\n", words[i], cnt[i]);
    return 0;
}
