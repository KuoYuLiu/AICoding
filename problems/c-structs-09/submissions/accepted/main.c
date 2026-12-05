#include <stdio.h>
#include <string.h>
#include <string.h>

struct Student {
    char name[31];
    int score;
};

int main(void) {
    struct Student s[100], t;
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%30s %d", s[i].name, &s[i].score);
    for (int i = 0; i < n; i++)
        for (int j = 0; j + 1 < n - i; j++) {
            int swap = s[j].score < s[j + 1].score ||
                       (s[j].score == s[j + 1].score && strcmp(s[j].name, s[j + 1].name) > 0);
            if (swap) {
                t = s[j];
                s[j] = s[j + 1];
                s[j + 1] = t;
            }
        }
    for (int i = 0; i < n; i++) printf("%s %d\n", s[i].name, s[i].score);
    return 0;
}
