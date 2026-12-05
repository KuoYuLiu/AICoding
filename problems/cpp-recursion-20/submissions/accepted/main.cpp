#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int n, k, total = 0;
vector<int> cur;

void choose(int start) {
    if ((int)cur.size() == k) {
        for (int i = 0; i < k; i++) cout << cur[i] << (i + 1 < k ? " " : "\n");
        total++;
        return;
    }
    for (int v = start; v <= n; v++) {
        cur.push_back(v);
        choose(v + 1);
        cur.pop_back();
    }
}

int main() {
    cin >> n >> k;
    choose(1);
    cout << total << "\n";
    return 0;
}
