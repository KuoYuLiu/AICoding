#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Stack {
    int *data;
    int size, cap;
};

int push(struct Stack *s, int x) {
    if (s->size == s->cap) {
        int *t = realloc(s->data, sizeof(int) * (size_t)s->cap * 2);
        if (t == NULL) return 0;
        s->data = t;
        s->cap *= 2;
    }
    s->data[s->size++] = x;
    return 1;
}

int main(void) {
    struct Stack s = {malloc(sizeof(int) * 2), 0, 2};
    if (s.data == NULL) return 1;
    int q, x;
    char cmd[8];
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%7s", cmd);
        if (strcmp(cmd, "push") == 0) {
            scanf("%d", &x);
            if (!push(&s, x)) return 1;
        } else if (strcmp(cmd, "size") == 0) {
            printf("%d\n", s.size);
        } else if (s.size == 0) {
            printf("empty\n");
        } else if (strcmp(cmd, "pop") == 0) {
            printf("%d\n", s.data[--s.size]);
        } else {
            printf("%d\n", s.data[s.size - 1]);
        }
    }
    printf("capacity %d\n", s.cap);
    free(s.data);
    return 0;
}
