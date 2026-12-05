#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n;
    cin >> n;
    map<string, int> votes;
    for (int i = 0; i < n; i++) {
        string name;
        cin >> name;
        votes[name]++;
    }
    string winner;
    int most = 0;
    for (auto &p : votes) {
        cout << p.first << " " << p.second << "\n";
        if (p.second > most) {
            most = p.second;
            winner = p.first;
        }
    }
    cout << "winner: " << winner << "\n";
    return 0;
}
