#include <stdio.h>
#include <string.h>

struct Card {
    int rank, suit;
};

struct Card parse(const char *s) {
    struct Card c;
    int len = (int)strlen(s);
    c.rank = 0;
    for (int i = 0; i < len - 1; i++) c.rank = c.rank * 10 + (s[i] - '0');
    c.suit = (int)(strchr("CDHS", s[len - 1]) - "CDHS");
    return c;
}

int beats(struct Card a, struct Card b) {
    return a.rank != b.rank ? a.rank > b.rank : a.suit > b.suit;
}

int main(void) {
    int n, wa = 0, wb = 0;
    char buf[8];
    struct Card a[52], b[52];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%7s", buf);
        a[i] = parse(buf);
    }
    for (int i = 0; i < n; i++) {
        scanf("%7s", buf);
        b[i] = parse(buf);
    }
    for (int i = 0; i < n; i++) {
        if (beats(a[i], b[i])) wa++;
        else if (beats(b[i], a[i])) wb++;
    }
    printf("%d %d\n%s\n", wa, wb, wa > wb ? "A" : wb > wa ? "B" : "tie");
    return 0;
}
