#include <stdio.h>
#include <stdlib.h>

struct Node {
    int v;
    struct Node *next;
};

int main(void) {
    int n, v, x;
    struct Node *head = NULL;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v);
        struct Node *nd = malloc(sizeof *nd);
        if (nd == NULL) return 1;
        nd->v = v;
        nd->next = head;
        head = nd;
    }
    scanf("%d", &x);
    struct Node **pp = &head;
    while (*pp != NULL) {
        if ((*pp)->v == x) {
            struct Node *dead = *pp;
            *pp = dead->next;
            free(dead);
        } else {
            pp = &(*pp)->next;
        }
    }
    if (head == NULL) printf("empty");
    for (struct Node *p = head; p != NULL; p = p->next) printf(p == head ? "%d" : " %d", p->v);
    printf("\n");
    while (head != NULL) {
        struct Node *t = head->next;
        free(head);
        head = t;
    }
    return 0;
}
