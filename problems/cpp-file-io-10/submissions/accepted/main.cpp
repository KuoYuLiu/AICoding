#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <fstream>
#include <sstream>
#include <map>
#include <cctype>
using namespace std;

void writeNumbers(const string &name, int count) {
    ofstream out(name);
    for (int i = 0; i < count; i++) {
        int x;
        cin >> x;
        out << x << "\n";
    }
}

int main() {
    int n, m;
    cin >> n;
    writeNumbers("a.txt", n);
    cin >> m;
    writeNumbers("b.txt", m);
    {
        ifstream a("a.txt"), b("b.txt");
        ofstream c("c.txt");
        int x, y;
        bool hasX = bool(a >> x), hasY = bool(b >> y);
        while (hasX || hasY) {
            if (!hasY || (hasX && x <= y)) {
                c << x << "\n";
                hasX = bool(a >> x);
            } else {
                c << y << "\n";
                hasY = bool(b >> y);
            }
        }
    }
    ifstream in("c.txt");
    int v;
    bool first = true;
    while (in >> v) {
        cout << (first ? "" : " ") << v;
        first = false;
    }
    cout << "\n";
    return 0;
}
