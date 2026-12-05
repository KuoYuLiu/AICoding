#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

int main() {
    int n, q, i;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    cin >> q;
    while (q--) {
        cin >> i;
        try {
            cout << a.at(i) << "\n";
        } catch (const out_of_range &e) {
            cout << "index out of range\n";
        }
    }
    return 0;
}
