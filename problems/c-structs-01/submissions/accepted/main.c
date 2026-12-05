#include <stdio.h>
#include <string.h>

struct Student {
    char name[31];
    int score;
};

int main(void) {
    struct Student s;
    scanf("%30s %d", s.name, &s.score);
    printf("%s: %d\n", s.name, s.score);
    return 0;
}
