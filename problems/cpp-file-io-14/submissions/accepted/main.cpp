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

int main() {
    int n;
    cin >> n;
    cin.ignore();
    {
        ofstream out("article.txt");
        for (int i = 0; i < n; i++) {
            string line;
            getline(cin, line);
            out << line << "\n";
        }
    }
    ifstream in("article.txt");
    map<string, int> cnt;
    string word;
    char c;
    while (in.get(c)) {
        if (isalpha(c)) {
            word += tolower(c);
        } else if (!word.empty()) {
            cnt[word]++;
            word.clear();
        }
    }
    if (!word.empty()) cnt[word]++;
    for (auto &kv : cnt) cout << kv.first << " " << kv.second << "\n";
    return 0;
}
