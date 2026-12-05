#include <stdio.h>
#include <string.h>

typedef struct {
    char name[31];
    int s[3];
} Student;

int main(void) {
    Student st[50];
    int n, best = 0, bestSum = -1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%30s %d %d %d", st[i].name, &st[i].s[0], &st[i].s[1], &st[i].s[2]);
        int sum = st[i].s[0] + st[i].s[1] + st[i].s[2];
        printf("%s %.1f\n", st[i].name, sum / 3.0);
        if (sum > bestSum) {
            bestSum = sum;
            best = i;
        }
    }
    printf("%s\n", st[best].name);
    return 0;
}
