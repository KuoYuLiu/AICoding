#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    string line, w;
    getline(cin, line);
    stringstream ss(line);
    int count = 0;
    size_t longest = 0;
    while (ss >> w) {
        count++;
        longest = max(longest, w.size());
    }
    cout << count << " " << longest << "\n";
    return 0;
}
