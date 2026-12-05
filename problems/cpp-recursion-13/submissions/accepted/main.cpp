#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int n;
vector<int> cur;
vector<bool> used;

void perm() {
    if ((int)cur.size() == n) {
        for (int i = 0; i < n; i++) cout << cur[i] << (i + 1 < n ? " " : "\n");
        return;
    }
    for (int v = 1; v <= n; v++) {
        if (used[v]) continue;
        used[v] = true;
        cur.push_back(v);
        perm();
        cur.pop_back();
        used[v] = false;
    }
}

int main() {
    cin >> n;
    used.assign(n + 1, false);
    perm();
    return 0;
}
