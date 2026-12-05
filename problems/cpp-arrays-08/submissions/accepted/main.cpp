#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n), b(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    for (int i = 0; i < n; i++) cin >> b[i];
    int same = 0;
    for (int i = 0; i < n; i++) {
        cout << a[i] + b[i] << (i + 1 < n ? " " : "\n");
        if (a[i] == b[i]) same++;
    }
    cout << same << "\n";
    return 0;
}
