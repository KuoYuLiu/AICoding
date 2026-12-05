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

int readBest() {
    ifstream in("best.txt");
    int best = 0;
    if (in) in >> best;
    return best;
}

int main() {
    int n, s;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> s;
        int best = readBest();
        if (s > best) {
            ofstream out("best.txt");
            out << s << "\n";
            cout << "new record " << s << "\n";
        } else {
            cout << "keep " << best << "\n";
        }
    }
    return 0;
}
