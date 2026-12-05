#include <stdio.h>

struct Save {
    char name[31];
    int level, gold, items[3];
};

int saveGame(const char *file, const struct Save *s) {
    FILE *fp = fopen(file, "w");
    if (fp == NULL) return 0;
    fprintf(fp, "%s %d %d %d %d %d\n", s->name, s->level, s->gold, s->items[0], s->items[1], s->items[2]);
    fclose(fp);
    return 1;
}

int loadGame(const char *file, struct Save *s) {
    FILE *fp = fopen(file, "r");
    if (fp == NULL) return 0;
    int ok = fscanf(fp, "%30s %d %d %d %d %d", s->name, &s->level, &s->gold, &s->items[0], &s->items[1], &s->items[2]) == 6;
    fclose(fp);
    return ok;
}

int main(void) {
    struct Save s;
    int a, b, i, c;
    scanf("%30s %d %d %d %d %d", s.name, &s.level, &s.gold, &s.items[0], &s.items[1], &s.items[2]);
    if (!saveGame("save.txt", &s)) return 1;
    scanf("%d %d %d %d", &a, &b, &i, &c);
    struct Save t;
    if (!loadGame("save.txt", &t)) return 1;
    t.level += a;
    t.gold += b;
    if (t.gold < 0) t.gold = 0;
    t.items[i - 1] += c;
    if (!saveGame("save.txt", &t)) return 1;
    char line[128];
    FILE *fp = fopen("save.txt", "r");
    if (fp == NULL) return 1;
    while (fgets(line, sizeof line, fp) != NULL) printf("%s", line);
    fclose(fp);
    return 0;
}
