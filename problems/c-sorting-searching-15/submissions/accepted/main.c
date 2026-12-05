#include <stdio.h>

struct Student {
    char name[31];
    int score;
};

int main(void) {
    int n;
    struct Student s[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%30s %d", s[i].name, &s[i].score);
    for (int i = 1; i < n; i++) {
        struct Student key = s[i];
        int j = i - 1;
        while (j >= 0 && s[j].score < key.score) {
            s[j + 1] = s[j];
            j--;
        }
        s[j + 1] = key;
    }
    for (int i = 0; i < n; i++) printf("%s %d\n", s[i].name, s[i].score);
    return 0;
}
