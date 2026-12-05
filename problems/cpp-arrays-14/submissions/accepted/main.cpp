#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, v;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    cin >> v;
    int len = 0;
    for (int i = 0; i < n; i++)
        if (a[i] != v) a[len++] = a[i];
    if (len == 0) cout << "empty";
    for (int i = 0; i < len; i++) cout << a[i] << (i + 1 < len ? " " : "");
    cout << "\n" << len << "\n";
    return 0;
}
