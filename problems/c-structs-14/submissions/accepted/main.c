#include <stdio.h>

struct Player {
    char name[31];
    int level, score;
};

void addScore(struct Player *p, int pts) {
    p->score += pts;
    while (p->score >= 100) {
        p->level++;
        p->score -= 100;
    }
}

int main(void) {
    struct Player p;
    int n, pts;
    scanf("%30s %d %d", p.name, &p.score, &n);
    p.level = 1;
    for (int i = 0; i < n; i++) {
        scanf("%d", &pts);
        addScore(&p, pts);
    }
    printf("%s %d %d\n", p.name, p.level, p.score);
    return 0;
}
