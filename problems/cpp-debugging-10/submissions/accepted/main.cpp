#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    vector<int> a;
    int x;
    while (cin >> x && x != -1) a.push_back(x);
    cout << a.size() << "\n";
    for (int i = a.size() - 1; i >= 0; i--) cout << a[i] << (i > 0 ? " " : "\n");
    return 0;
}
