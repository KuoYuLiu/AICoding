#include <stdio.h>
#include <string.h>

struct Entry {
    char name[31];
    int score;
};

int main(void) {
    struct Entry board[21], e;
    int k, n, size = 0;
    scanf("%d %d", &k, &n);
    for (int t = 0; t < n; t++) {
        scanf("%30s %d", e.name, &e.score);
        int pos = size;
        while (pos > 0 && board[pos - 1].score < e.score) {
            board[pos] = board[pos - 1];
            pos--;
        }
        board[pos] = e;
        if (size < k) size++;
    }
    for (int i = 0; i < size; i++) printf("%d. %s %d\n", i + 1, board[i].name, board[i].score);
    return 0;
}
